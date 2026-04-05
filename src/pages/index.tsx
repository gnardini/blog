import React from 'react';
import ProjectView from '../components/ProjectView';

const About: React.FC = () => {
  return (
    <div className="flex flex-col max-w-2xl mx-auto mt-12 px-4">
      <div className="mb-16">
        <p className="text-lg text-gray-300 leading-relaxed">
          Staff Software Engineer at Canals. Previously CTO & Co-Founder at Pathways, and Founder
          of Celo Tracker. Building software professionally since 2015 — at Google, as a founding
          engineer, and on side projects.
        </p>
      </div>

      <div className="mb-6">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-500 mb-6">
          Founded
        </h2>
        <div className="flex flex-col gap-4">
          <ProjectView
            name="Pathways"
            link="https://mypathways.com"
            description="Flexible platform to create and sell online courses"
          />
          <ProjectView
            name="Celo Tracker"
            link="https://celotracker.com"
            description="Portfolio management platform for Celo blockchain"
          />
        </div>
      </div>

      <div className="mt-10">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-500 mb-6">
          Side Projects
        </h2>
        <div className="flex flex-col gap-4">
          <ProjectView
            name="Kamara"
            link="https://kamaraapp.com"
            description="AI-powered programming tool that writes full features from prompts"
          />
          <ProjectView
            name="ARAM Zone"
            link="https://aram.zone"
            description="Specialized stats for League of Legends ARAM mode"
          />
        </div>
      </div>
    </div>
  );
};

export default About;
