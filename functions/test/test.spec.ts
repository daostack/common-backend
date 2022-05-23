import { describe, it } from "mocha";
import { expect } from "chai";

describe("Test", () => {

    it('should work', () => {

        const one = 1;

        expect(one).to.equal(1, 'wow! its a one')
    })

})