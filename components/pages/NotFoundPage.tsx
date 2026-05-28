
import React from 'react';
import { Link } from 'react-router-dom';
import { buttonVariants } from '../ui/Button';
import { cn } from '../../lib/utils';

const NotFoundPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen text-center">
      <h1 className="text-6xl font-bold text-sky-500">404</h1>
      <h2 className="text-2xl font-semibold mt-4">Page Not Found</h2>
      <p className="text-slate-400 mt-2">
        Sorry, the page you are looking for does not exist.
      </p>
      <Link to="/" className={cn(buttonVariants(), "mt-6")}>
        Go to Dashboard
      </Link>
    </div>
  );
};

export default NotFoundPage;
