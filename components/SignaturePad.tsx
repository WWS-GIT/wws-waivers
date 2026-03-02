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
        <label htmlFor="full_name" className="block mb-3 uppercase" style={{
          color: '#051c2c',
          fontSize: '14px',
          fontWeight: 700,
          letterSpacing: '0.5px'
        }}>
          Full Legal Name *
        </label>
        <input
          type="text"
          id="full_name"
          value={fullName}
          onChange={(e) => onNameChange(e.target.value)}
          className="w-full px-4 py-3 border transition-colors"
          style={{
            borderColor: '#e8e8e8',
            borderRadius: '0',
            borderWidth: '2px',
            color: '#141414',
            backgroundColor: 'white',
            fontSize: '16px'
          }}
          placeholder="Enter your full name"
        />
      </div>

      {/* Signature Canvas */}
      <div>
        <label className="block mb-3 uppercase" style={{
          color: '#051c2c',
          fontSize: '14px',
          fontWeight: 700,
          letterSpacing: '0.5px'
        }}>
          Signature *
        </label>
        <div className="overflow-hidden bg-white" style={{
          border: '2px solid #e8e8e8',
          borderRadius: '0'
        }}>
          <SignatureCanvas
            ref={sigCanvas}
            onEnd={handleEnd}
            canvasProps={{
              className: 'signature-canvas w-full h-48 touch-none',
              style: { touchAction: 'none' },
            }}
          />
        </div>
        <p className="mt-3" style={{
          fontSize: '13px',
          color: '#141414',
          fontStyle: 'italic'
        }}>
          Sign above using your finger or mouse
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          type="button"
          onClick={clearSignature}
          className="flex-1 font-bold uppercase transition-all duration-200"
          style={{
            backgroundColor: '#e8e8e8',
            color: '#051c2c',
            border: '2px solid #e8e8e8',
            borderRadius: '0',
            padding: '14px 24px',
            fontSize: '14px',
            fontWeight: 700,
            letterSpacing: '0.5px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#d9d9d6';
            e.currentTarget.style.borderColor = '#d9d9d6';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#e8e8e8';
            e.currentTarget.style.borderColor = '#e8e8e8';
          }}
        >
          Clear Signature
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={!isValid}
          className="flex-1 font-bold uppercase transition-all duration-200"
          style={{
            backgroundColor: isValid ? '#051c2c' : '#9ca3af',
            color: '#ffffff',
            border: isValid ? '2px solid #051c2c' : '2px solid #9ca3af',
            borderRadius: '0',
            padding: '14px 24px',
            fontSize: '14px',
            fontWeight: 700,
            letterSpacing: '0.5px',
            cursor: isValid ? 'pointer' : 'not-allowed'
          }}
          onMouseEnter={(e) => {
            if (isValid) {
              e.currentTarget.style.backgroundColor = '#f3d54e';
              e.currentTarget.style.borderColor = '#f3d54e';
            }
          }}
          onMouseLeave={(e) => {
            if (isValid) {
              e.currentTarget.style.backgroundColor = '#051c2c';
              e.currentTarget.style.borderColor = '#051c2c';
            }
          }}
        >
          Save & Continue
        </button>
      </div>

      {!isValid && (
        <p className="text-center" style={{
          fontSize: '13px',
          color: '#dc2626'
        }}>
          Please enter your name and provide a signature
        </p>
      )}
    </div>
  );
}
