import React from 'react';

interface TabProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
}

const Tab: React.FC<TabProps> = ({ label, isActive, onClick }) => (
  <button
    role="tab"
    aria-selected={isActive}
    className={`px-4 py-2 cursor-pointer whitespace-nowrap flex-shrink-0 ${isActive ? 'border-b-2 border-blue-500 font-bold' : 'border-b border-gray-100/20 text-gray-400'}`}
    onClick={onClick}
  >
    {label}
  </button>
);

interface TabNavigationProps {
  tabs: string[];
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const TabNavigation: React.FC<TabNavigationProps> = ({ tabs, activeTab, onTabChange }) => {
  return (
    <div role="tablist" className="flex mb-4 overflow-x-auto">
      {tabs.map((tab) => (
        <Tab key={tab} label={tab} isActive={activeTab === tab} onClick={() => onTabChange(tab)} />
      ))}
    </div>
  );
};
