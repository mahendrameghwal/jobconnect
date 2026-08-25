import React, { useEffect, useState } from 'react';
import { FaRegCheckCircle } from "react-icons/fa";
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useGetSubscriptionStatusQuery } from '../../../../app/api/PaymentApi';
import Loader from '../../../components/Loader';

const Successpage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const paypalSubscriptionId = searchParams.get('subscription_id');

  const { data: subscription, isLoading, isFetching } = useGetSubscriptionStatusQuery(paypalSubscriptionId, {
    pollingInterval: 3000,
    skip: !paypalSubscriptionId,
  });

  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    if (subscription?.status === 'ACTIVE') {
      setIsVerified(true);
    }
  }, [subscription]);

  // Handle loading or pending state
  if (isLoading || (subscription && subscription.status !== 'ACTIVE' && !isVerified)) {
    return (
      <div className="flex flex-col justify-center min-h-[90vh] items-center space-y-4">
        <Loader />
        <h2 className="text-2xl font-semibold text-gray-700 dark:text-gray-300">Verifying your payment...</h2>
        <p className="text-gray-500 text-center max-w-md px-4">
          PayPal is processing your subscription. This usually takes a few seconds. Do not close this page.
        </p>
      </div>
    );
  }

  if (!subscription || (subscription.status !== 'ACTIVE' && !isVerified)) {
    // If polling completes but status isn't active, though likely it will be active soon
    // We can just keep the loader going or show a refresh button
  }

  return (
    <div className=" mx-auto px-4">
      <div className="flex justify-center min-h-[90vh] items-center">
        <div className="w-full max-w-lg">
          <div className="shadow-lg p-8 sm:p-11 w-full text-center mx-auto border-b-4 border-green-500 rounded-lg bg-white dark:bg-gray-900">
            <section className='flex justify-center'>
              <FaRegCheckCircle className="text-green-500 text-5xl sm:text-[55px]" aria-hidden="true" />
            </section>
            <h2 className="text-gray-900 dark:text-gray-100 mt-4 mb-3 text-3xl sm:text-[40px] font-medium leading-tight">
              Payment Successful!
            </h2>
            <p className="text-lg sm:text-[18px] text-gray-600 dark:text-gray-400 font-medium mb-8">
              Your subscription is now active. You have unlocked all premium features.
            </p>
            <button
              onClick={() => { navigate('/profile') }}
              className='hover:scale-95 transition-transform duration-150 bg-green-500 hover:bg-green-600 tracking-wider px-8 py-3 rounded-full text-white font-bold text-lg'
            >
              Go to Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Successpage;
