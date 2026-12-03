import type { Post } from '../types/post';
import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import { SubscribeView } from '../components/SubscribeView';

interface BlogPostProps {
  post: Post;
}

const BlogPost: React.FC<BlogPostProps> = ({ post }) => {
  return (
    <div className="max-w-screen-md mx-auto mt-4 sm:mt-12 px-4">
      <p className="ml-4 mb-1 text-gray-500">{post.date}</p>
      <ReactMarkdown
        components={{
          h1: ({ node, ...props }) => (
            <div className="flex mb-4">
              <div className="flex items-stretch">
                <div className="w-1 self-stretch bg-primary-accent mr-3"></div>
              </div>
              <h1 {...props} className="font-semibold text-3xl" />
            </div>
          ),
          h2: ({ node, ...props }) => <h2 {...props} className="font-semibold text-2xl" />,
          p: ({ node, ...props }) => <p {...props} className="mt-4 mb-4 text-lg" />,
        }}
        rehypePlugins={[rehypeRaw]}
      >
        {post.content}
      </ReactMarkdown>
      <SubscribeView className="mt-10" />
    </div>
  );
};

export default BlogPost;
