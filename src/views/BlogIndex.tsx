import type { Post } from '../types/post';
import React from 'react';
import Blog from '../components/Blog';
import { SubscribeView } from '../components/SubscribeView';

interface HomeProps {
  posts: Post[];
}

const Home: React.FC<HomeProps> = ({ posts }) => {
  return (
    <div className="max-w-screen-md mx-auto mt-12 px-4 h-full">
      <Blog posts={posts} />
      <SubscribeView className="mt-16" />
    </div>
  );
};

export default Home;
