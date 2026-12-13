/// <reference types="vite/client" />

declare module 'project_explorer/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType<{ embedded?: boolean }>;
  export default App;
}

declare module 'dev_playground/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType<{ embedded?: boolean }>;
  export default App;
}

declare module 'arch_showcase/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType<{ embedded?: boolean }>;
  export default App;
}
