import React from 'react';

interface ProjectViewProps {
  name: string;
  link: string;
  description: string;
}

const ProjectView: React.FC<ProjectViewProps> = ({ name, link, description }) => {
  return (
    <div className="flex items-center justify-between py-4 border-b border-gray-800">
      <div>
        <span className="font-semibold text-white mr-3">{name}</span>
        <span className="text-gray-400">{description}</span>
      </div>
      <a
        href={`${link}?ref=gnardini`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary-accent hover:underline text-sm ml-6 shrink-0"
      >
        Visit →
      </a>
    </div>
  );
};

export default ProjectView;
