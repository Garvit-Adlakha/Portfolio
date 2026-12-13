
    export type RemoteKeys = 'arch_showcase/App';
    type PackageType<T> = T extends 'arch_showcase/App' ? typeof import('arch_showcase/App') :any;