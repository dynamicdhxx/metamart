// components/CheckoutButton.js
import { useState, useEffect } from 'react';
import { checkoutAll } from './cart';
import { toast } from 'react-toastify';

// Demo Payment Modal Component
const DemoPaymentModal = ({ amount, onClose, onSuccess }) => {
  const [step, setStep] = useState('select'); // select, processing, success
  const [selectedMethod, setSelectedMethod] = useState(null);

  const paymentMethods = [
    { id: 'upi', name: 'UPI', icon: '📱', desc: 'Google Pay, PhonePe, Paytm' },
    { id: 'card', name: 'Card', icon: '💳', desc: 'Credit / Debit Card' },
    { id: 'netbanking', name: 'Net Banking', icon: '🏦', desc: 'All Indian Banks' },
    { id: 'wallet', name: 'Wallet', icon: '👛', desc: 'Paytm, Amazon Pay' },
  ];

  const handlePay = () => {
    setStep('processing');
    // Simulate payment processing
    setTimeout(() => {
      setStep('success');
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-[420px] max-h-[90vh] overflow-hidden animate-[slideUp_0.3s_ease-out]">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center text-xl">🛒</div>
              <div>
                <h3 className="font-bold text-lg">Metamart</h3>
                <p className="text-white/80 text-sm">Secure Payment</p>
              </div>
            </div>
            <button onClick={onClose} className="text-white/80 hover:text-white text-2xl">&times;</button>
          </div>
        </div>

        {/* Amount */}
        <div className="px-6 py-4 bg-gray-50 border-b">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Amount to Pay</span>
            <span className="text-2xl font-bold text-gray-800">₹{Number(amount).toLocaleString()}</span>
          </div>
        </div>

        {/* Content based on step */}
        {step === 'select' && (
          <div className="p-6">
            <p className="text-gray-600 text-sm mb-4">Select Payment Method</p>
            <div className="space-y-3">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                    selectedMethod === method.id 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="text-2xl">{method.icon}</span>
                  <div className="text-left">
                    <p className="font-semibold text-gray-800">{method.name}</p>
                    <p className="text-sm text-gray-500">{method.desc}</p>
                  </div>
                  {selectedMethod === method.id && (
                    <span className="ml-auto text-blue-500 text-xl">✓</span>
                  )}
                </button>
              ))}
            </div>
            <button
              onClick={handlePay}
              disabled={!selectedMethod}
              className={`w-full mt-6 py-4 rounded-xl font-bold text-white transition-all ${
                selectedMethod 
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-90' 
                  : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              Pay ₹{Number(amount).toLocaleString()}
            </button>
            <p className="text-center text-xs text-gray-400 mt-4">🔒 Secured by 256-bit encryption</p>
          </div>
        )}

        {step === 'processing' && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Processing Payment</h3>
            <p className="text-gray-500">Please wait while we confirm your payment...</p>
          </div>
        )}

        {step === 'success' && (
          <div className="p-12 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">✓</span>
            </div>
            <h3 className="text-xl font-bold text-green-600 mb-2">Payment Successful!</h3>
            <p className="text-gray-500">Thank you for shopping at Metamart</p>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

const CheckoutButton = ({cost, success}) => {
  const [loading, setLoading] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);

  const handleCheckout = async () => {
    // Use demo mode - show our custom payment modal
    setShowDemoModal(true);
  };

  const handlePaymentSuccess = () => {
    checkoutAll();
    success();
    toast.success("Payment Successful! 🎉");
  };

  return (
    <>
      <button
        onClick={handleCheckout}
        disabled={loading}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
      >
        {loading ? 'Processing...' : 'Pay Now'}
      </button>

      {showDemoModal && (
        <DemoPaymentModal
          amount={cost}
          onClose={() => setShowDemoModal(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </>
  );
};

export default CheckoutButton;
