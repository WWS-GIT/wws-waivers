'use client';

import { useRef, useEffect, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';

interface SignaturePadProps {
  onSave: (signatureData: string) => void;
  fullName: string;
  onNameChange: (name: string) => void;
}

export default function SignaturePad({ onSave, fullName, onNameChange }: SignaturePadProps) {
  const sigCanvas = useRef<SignatureCanvas>(null);
  const [isEmpty, setIsEmpty] = useState(true);

  const clearSignature = () => {
    sigCanvas.current?.clear();
    setIsEmpty(true);
  };

  const handleEnd = () => {
    if (sigCanvas.current && !sigCanvas.current.isEmpty()) {
      setIsEmpty(false);
    }
  };

  const handleSave = () => {
    if (sigCanvas.current && !sigCanvas.current.isEmpty()) {
      const signatureData = sigCanvas.current.toDataURL();
      onSave(signatureData);
    }
  };

  const isValid = fullName.trim() !== '' && !isEmpty;

  return (
    <div className="space-y-6">
      {/* Name Input */}
      <div>
        <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 mb-2">
          Full Legal Name *
        </label>
        <input
          type="text"
          id="full_name"
          value={fullName}
          onChange={(e) => onNameChange(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
          placeholder="Enter your full name"
        />
      </div>

      {/* Signature Canvas */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Signature *
        </label>
        <div className="border-2 border-gray-300 rounded-lg overflow-hidden bg-white">
          <SignatureCanvas
            ref={sigCanvas}
            onEnd={handleEnd}
            canvasProps={{
              className: 'signature-canvas w-full h-48 touch-none',
              style: { touchAction: 'none' },
            }}
          />
        </div>
        <p className="text-sm text-gray-500 mt-2">
          Sign above using your finger or mouse
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          type="button"
          onClick={clearSignature}
          className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-lg transition-colors duration-200"
        >
          Clear Signature
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={!isValid}
          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200"
        >
          Save & Continue
        </button>
      </div>

      {!isValid && (
        <p className="text-sm text-red-600 text-center">
          Please enter your name and provide a signature
        </p>
      )}
    </div>
  );
}
