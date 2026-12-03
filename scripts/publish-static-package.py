"""Publish an immutable release archive to the shared-packages Coolify app."""

import base64
import hashlib
import json
import os
from pathlib import Path
import re
import sys
import tarfile
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen

API = "https://apps.gnardini.com/api/v1"
APP = "p4ebrn8vffmkkzqhdkvvtnxh"
HOST = "https://packages.gnardini.com"
VERSION = re.compile(r"[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?")
INITIAL_RELEASE = {
    "0.5.0": "7a6933853445262126a5ec34c257435d259b1939f29edace3a862690aa62802e",
}


def fetch(url, *, method="GET", headers=None, data=None):
    with urlopen(Request(url, data=data, headers=headers or {}, method=method), timeout=30) as response:
        return response.read()


def coolify(path, *, method="GET", payload=None):
    token = os.environ.get("COOLIFY_PACKAGE_PUBLISH_TOKEN")
    if not token:
        sys.exit("Set the COOLIFY_PACKAGE_PUBLISH_TOKEN Actions secret before publishing.")
    return json.loads(fetch(
        API + path,
        method=method,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        data=json.dumps(payload).encode() if payload is not None else None,
    ))


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def read_index():
    try:
        index = json.loads(fetch(f"{HOST}/shared/index.json"))
    except HTTPError as error:
        if error.code != 404:
            raise
        index = INITIAL_RELEASE.copy()

    if not isinstance(index, dict) or not index or any(
        not VERSION.fullmatch(version)
        or not isinstance(digest, str)
        or not re.fullmatch(r"[a-f0-9]{64}", digest)
        for version, digest in index.items()
    ):
        sys.exit("The package host returned an invalid release index.")
    return index


def download(version):
    return fetch(f"{HOST}/shared/{version}.tgz")


def dockerfile_for(archives):
    lines = ["FROM nginx:alpine", "RUN mkdir -p /usr/share/nginx/html/shared"]
    index = {version: sha256(data) for version, data in archives.items()}
    files = {f"{version}.tgz": data for version, data in archives.items()}
    files["index.json"] = json.dumps(index, sort_keys=True).encode()
    for name, data in sorted(files.items()):
        content = base64.b64encode(data).decode()
        lines.append(f"RUN printf '%s' '{content}' | base64 -d > /usr/share/nginx/html/shared/{name}")
    return base64.b64encode(("\n".join(lines) + "\n").encode()).decode()


def wait_for_deployment(deployment):
    deadline = time.monotonic() + 600
    while time.monotonic() < deadline:
        status = coolify(f"/deployments/{deployment}")["status"]
        if status == "finished":
            return
        if status not in {"queued", "in_progress"}:
            sys.exit(f"Coolify deployment {deployment} ended with status {status}.")
        time.sleep(5)
    sys.exit(f"Timed out waiting for Coolify deployment {deployment}.")


def publish(path):
    with tarfile.open(path, "r:gz") as archive:
        manifest = json.load(archive.extractfile("package/package.json"))
    version = manifest["version"]
    if manifest["name"] != "@gnardini/shared" or not VERSION.fullmatch(version):
        sys.exit("The archive must contain a versioned @gnardini/shared package.")
    payload = path.read_bytes()
    index = read_index()
    archives = {tag: download(tag) for tag in index}
    if any(sha256(data) != index[tag] for tag, data in archives.items()):
        sys.exit("An existing archive does not match the release index.")
    if version in archives:
        if archives[version] != payload:
            sys.exit(f"Refusing to overwrite the published {version} archive.")
        print(f"{HOST}/shared/{version}.tgz already serves this archive.")
        return

    # An archive served outside the index must also retain its published bytes.
    try:
        existing = download(version)
    except HTTPError as error:
        if error.code != 404:
            raise
    else:
        if existing != payload:
            sys.exit(f"Refusing to overwrite the published {version} archive.")

    archives[version] = payload
    coolify(f"/applications/{APP}", method="PATCH", payload={"dockerfile": dockerfile_for(archives)})
    deployment = coolify("/deploy", method="POST", payload={"uuid": APP})["deployments"][0]["deployment_uuid"]
    wait_for_deployment(deployment)

    expected = {tag: sha256(data) for tag, data in archives.items()}
    if read_index() != expected or any(sha256(download(tag)) != digest for tag, digest in expected.items()):
        sys.exit(f"Deployment {deployment} finished, but the live archive verification failed.")
    print(f"Published {HOST}/shared/{version}.tgz and verified all {len(archives)} release archives.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Provide exactly one release archive.")
    publish(Path(sys.argv[1]))
