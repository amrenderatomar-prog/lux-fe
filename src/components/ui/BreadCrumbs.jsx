// components/ui/Breadcrumbs.jsx
import { useLocation, useNavigate } from 'react-router-dom';
import { getBreadcrumbs } from '../../lib/utils';

const Breadcrumbs = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const crumbs = getBreadcrumbs(location.pathname);

  return (
    <nav className="text-xs font-medium text-lightGray mb-4 flex gap-1 items-center">
      {crumbs.map((crumb, index) => (
        <span key={crumb.path}>
          <span
            onClick={() => navigate(crumb.path)}
            className={`cursor-pointer hover:text-primaryDark ${index === crumbs.length - 1 ? 'text-primaryDark font-semibold' : ''}`}
          >
            {crumb.label}
          </span>
          {index !== crumbs.length - 1 && <span className="mx-1">/</span>}
        </span>
      ))}
    </nav>
  );
};

export default Breadcrumbs;
