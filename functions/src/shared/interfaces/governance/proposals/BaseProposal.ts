
export interface BaseProposal {
    global: {
        duration: number
        quorum: {
            [key: string]: number
        }
        forMin: number
        againstMax: number
    }
}
