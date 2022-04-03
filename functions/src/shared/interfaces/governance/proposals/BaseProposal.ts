
export interface BaseProposal {
    global: {
        duration: number
        quorum: {
            [key: string]: {
                amount: number
            }
        }
        forMin: number
        againstMax: number
    }
}
