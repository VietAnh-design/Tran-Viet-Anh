import KanbanBoard from './components/KanbanBoard';

export default function App() {
  return (
    <div className="min-h-screen bg-surface selection:bg-blue-100 flex">
      {/* Navigation Drawer (Side) */}
      <aside className="fixed left-0 top-0 h-full z-40 flex flex-col pt-20 bg-surface-container-low dark:bg-slate-950 w-72 transform -translate-x-full lg:translate-x-0 transition-transform duration-300 ease-in-out border-r border-outline-variant/10">
        <div className="px-6 mb-8 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-white overflow-hidden shadow-lg shadow-primary/20">
            <img 
              alt="Lead Architect" 
              className="w-full h-full object-cover" 
              src="https://picsum.photos/seed/architect/100/100" 
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <p className="font-manrope font-black text-primary leading-none mb-1">Lead Architect</p>
            <p className="font-inter font-medium text-xs text-slate-500">Project Alpha</p>
          </div>
        </div>
        
        <nav className="flex flex-col gap-1">
          <NavItem icon="dashboard" label="Workspace" active />
          <NavItem icon="analytics" label="Analytics" />
          <NavItem icon="group" label="Members" />
          <NavItem icon="settings" label="Settings" />
        </nav>

        <div className="mt-auto p-6">
          <div className="bg-surface-container-high rounded-2xl p-4">
            <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-2">Storage Usage</p>
            <div className="w-full bg-surface-variant h-1 rounded-full mb-2">
              <div className="bg-primary h-full w-[82%] rounded-full"></div>
            </div>
            <p className="text-[10px] text-on-surface-variant font-medium">8.2GB / 10GB Used</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:ml-72 flex flex-col min-h-screen">
        {/* Top Navigation */}
        <header className="bg-surface/80 backdrop-blur-md sticky top-0 z-30 border-b border-outline-variant/5">
          <div className="flex justify-between items-center px-8 py-6 w-full max-w-screen-2xl mx-auto">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-primary text-3xl font-medium">grid_view</span>
              <h1 className="font-manrope font-extrabold text-3xl tracking-tight text-primary">Architectural Kanban</h1>
            </div>
          </div>
        </header>

        <main className="max-w-screen-2xl mx-auto px-8 pb-12 w-full flex-1 flex flex-col pt-8">
          <KanbanBoard />
        </main>
      </div>
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: string; label: string; active?: boolean }) {
  return (
    <div className={`mx-2 my-1 p-3 flex items-center gap-3 font-inter font-semibold text-sm transition-all duration-300 rounded-lg cursor-pointer ${
      active 
        ? 'bg-primary text-white shadow-lg shadow-primary/10' 
        : 'text-slate-600 hover:bg-surface-container hover:text-primary'
    }`}>
      <span className="material-symbols-outlined font-light">{icon}</span>
      {label}
    </div>
  );
}

