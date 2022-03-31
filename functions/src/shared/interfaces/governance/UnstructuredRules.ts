export interface UnstructuredRules {
    [key: string]: {
        id: Readonly<string>
        title: string
        definition: string
    }
}