
    export type RemoteKeys = 'project_explorer/App';
    type PackageType<T> = T extends 'project_explorer/App' ? typeof import('project_explorer/App') :any;