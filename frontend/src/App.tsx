import React, { useState } from 'react';
import { Search, Camera, FileText, HelpCircle } from 'lucide-react';
import SearchTab from './components/SearchTab';
import VisionTab from './components/VisionTab';

type TabType = 'search' | 'vision' | 'receipts' | 'examples' | 'faq';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('search');

  const tabs = [
    { id: 'search' as TabType, label: 'Search', icon: Search },
    { id: 'vision' as TabType, label: 'Vision', icon: Camera },
    { id: 'receipts' as TabType, label: 'Receipts', icon: FileText },
    { id: 'examples' as TabType, label: 'Examples', icon: HelpCircle },
    { id: 'faq' as TabType, label: 'FAQ', icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
              <span className="text-black font-bold text-sm">R</span>
            </div>
            <span className="text-green-400 font-medium text-lg">reewild</span>
          </div>
          
          <h1 className="text-4xl font-bold mb-4">Carbon Foodprint Estimator</h1>
          <p className="text-gray-300 mb-6 max-w-4xl">
            Built by Reewild for Microsoft's GPS Spring 2023 Sustainability Hackathon.
          </p>
          <p className="text-gray-400 mb-8 max-w-4xl">
            Harnessing the power of GPT-3 to estimate the carbon score of any dish. Under the hood, we use OpenAI's GPT-3 models and embeddings to generate estimates based on publicly available recipe and ingredient LCA data.
          </p>

          {/* Navigation Tabs */}
          <nav className="flex gap-6 border-b border-gray-700">
            {tabs.map((tab) => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-green-500 text-green-400'
                      : 'border-transparent text-gray-400 hover:text-white'
                  }`}
                >
                  <IconComponent size={16} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {activeTab === 'search' && <SearchTab />}
        {activeTab === 'vision' && <VisionTab />}
        {activeTab === 'receipts' && (
          <div className="text-center py-20">
            <FileText size={48} className="mx-auto text-gray-500 mb-4" />
            <p className="text-gray-400">Receipt analysis coming soon...</p>
          </div>
        )}
        {activeTab === 'examples' && (
          <div className="text-center py-20">
            <HelpCircle size={48} className="mx-auto text-gray-500 mb-4" />
            <p className="text-gray-400">Examples coming soon...</p>
          </div>
        )}
        {activeTab === 'faq' && (
          <div className="text-center py-20">
            <HelpCircle size={48} className="mx-auto text-gray-500 mb-4" />
            <p className="text-gray-400">FAQ coming soon...</p>
          </div>
        )}
      </div>

      {/* Disclaimer */}
      <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80">
        <div className="bg-yellow-900/20 border border-yellow-600/30 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <span className="text-yellow-400 text-sm">⚠️</span>
            <p className="text-yellow-200 text-xs">
              Disclaimer: I'm just a bot working to help you reduce atmospheric emissions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;