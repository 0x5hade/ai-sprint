import { Outlet } from 'react-router-dom';
import Navbar from '../components/Dashboard/Navbar';
import Footer from '../components/Dashboard/Footer';

// Wraps every authenticated page. Pages render inside <Outlet />.
function MainLayout() {
  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Navbar />
      <main className="container py-4 flex-grow-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default MainLayout;