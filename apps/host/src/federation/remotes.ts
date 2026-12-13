import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export interface RemoteProps {
  embedded?: boolean;
}

export const REMOTE_COMPONENTS: Record<string, LazyExoticComponent<ComponentType<RemoteProps>>> = {
  'project-explorer': lazy(() => import('project_explorer/App')),
  'dev-playground': lazy(() => import('dev_playground/App')),
  'arch-showcase': lazy(() => import('arch_showcase/App')),
};
