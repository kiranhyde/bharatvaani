import Sidebar from './Sidebar';
import RightPanel from './RightPanel';

export default function Layout({ children, hideRight = false }) {
  return (
    <div className="min-h-screen flex max-w-7xl mx-auto">
      {/* Left sidebar */}
      <Sidebar />

      {/* Main content */}
      <main className="flex-1 min-w-0 border-r border-gray-800">
        {children}
      </main>

      {/* Right panel */}
      {!hideRight && (
        <div className="hidden xl:block w-80 flex-shrink-0">
          <RightPanel />
        </div>
      )}
    </div>
  );
}
