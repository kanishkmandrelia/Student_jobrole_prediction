
import React from 'react';

interface StepperProps {
  steps: string[];
  currentStep: number;
}

const Stepper: React.FC<StepperProps> = ({ steps, currentStep }) => {
  return (
    <div className="w-full mb-8">
      <div className="flex items-center">
        {steps.map((step, index) => (
          <React.Fragment key={index}>
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-white transition-colors duration-300 ${
                  index <= currentStep ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                {index < currentStep ? '✓' : index + 1}
              </div>
              <p className={`mt-2 text-xs text-center ${index <= currentStep ? 'text-blue-600 font-semibold' : 'text-slate-500'}`}>{step}</p>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`flex-1 h-1 transition-colors duration-300 ${
                  index < currentStep ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              ></div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default Stepper;
