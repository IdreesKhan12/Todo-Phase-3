import React from 'react';

const features = [
  {
    icon: '\u2713',
    title: 'Task Management',
    description: 'Create, edit, and organize your tasks with ease. Track due dates and completion status.',
  },
  {
    icon: '\uD83E\uDD16',
    title: 'AI Chat Assistant',
    description: 'Chat with an AI assistant that can create, update, and manage your tasks for you.',
  },
  {
    icon: '\uD83D\uDCCB',
    title: 'Organize & Prioritize',
    description: 'Keep your tasks organized with descriptions, due dates, and completion tracking.',
  },
  {
    icon: '\uD83D\uDD12',
    title: 'Secure & Private',
    description: 'Your data is protected with authentication. Only you can see and manage your tasks.',
  },
];

export default function FeaturesSection() {
  return (
    <section className="py-16 px-4 bg-bg-surface dark:bg-bg-surface">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold text-text-primary dark:text-text-primary text-center mb-12">
          Everything you need to stay productive
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="bg-bg-card dark:bg-bg-card rounded-xl p-6 shadow-sm border border-border-default dark:border-border-default"
            >
              <div className="text-3xl mb-4">{feature.icon}</div>
              <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-text-secondary dark:text-text-secondary">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
