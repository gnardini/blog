import React from 'react';
import { AiOutlineGithub, AiOutlineLinkedin } from 'react-icons/ai';

const Header: React.FC = () => {
  return (
    <header className="flex flex-col md:flex-row justify-between items-center py-8 sm:py-16 max-w-screen-md mx-auto">
      <a href="/" className="flex items-center mb-6 md:mb-0 text-text-primary">
        <img
          src="/profile-pic.jpg"
          alt="Your profile picture"
          className="rounded-full w-12 h-12 mr-4"
        />
        <h1 className="text-4xl font-semibold tracking-wide sm:tracking-widest">GONZA NARDINI</h1>
      </a>
      <div className="flex flex-wrap justify-center items-center">
        <a
          href="https://www.linkedin.com/in/gnardini/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xl text-text-primary hover:text-primary-accent mx-3 my-2"
        >
          <AiOutlineLinkedin />
        </a>
        <div className="w-[1px] h-4 bg-gray-500 mx-3 hidden md:block" />
        <a
          href="https://github.com/gnardini"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xl text-text-primary hover:text-primary-accent mx-3 my-2"
        >
          <AiOutlineGithub />
        </a>
      </div>
    </header>
  );
};

export default Header;
