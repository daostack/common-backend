
interface RelativeOutcomePercentageArgs {
    weight: number,
    outcomeCount: number,
    totalVotesForWeight: number
}

export const relativeOutcomePercentage = ({
    weight,
    outcomeCount,
    totalVotesForWeight
}: RelativeOutcomePercentageArgs) => {
    if (totalVotesForWeight === 0) return 0
    return (weight * outcomeCount) / totalVotesForWeight
}