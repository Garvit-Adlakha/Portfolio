
    export type RemoteKeys = 'dev_playground/App';
    type PackageType<T> = T extends 'dev_playground/App' ? typeof import('dev_playground/App') :any;