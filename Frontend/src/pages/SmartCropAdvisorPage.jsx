import MainNavbar from '../components/MainNavbar';
import SmartCropAdvisor from './SmartCropAdvisor';

export default function SmartCropAdvisorPage() {
  return (
    <div className="min-vh-100 bg-light">
      <MainNavbar />
      <main className="container-fluid px-3 px-lg-4 py-4">
        <div className="mx-auto" style={{ maxWidth: '1440px' }}>
          <SmartCropAdvisor />
        </div>
      </main>
    </div>
  );
}
