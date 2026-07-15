import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="flex min-h-[calc(100vh-73px)] flex-col items-center justify-center px-6 text-center">
    <p className="text-sm font-semibold text-brand-600">404</p>
    <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">Page not found</h1>
    <p className="mt-2 text-slate-500">The page you're looking for doesn't exist or has moved.</p>
    <Link to="/" className="btn-primary mt-6">
      Back to home
    </Link>
  </div>
);

export default NotFound;
