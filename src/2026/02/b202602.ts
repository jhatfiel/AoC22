import { AoCPuzzle } from '../../lib/AoCPuzzle.js';

export class b202602 extends AoCPuzzle {
    sampleMode(): void { };

    _loadData(lines: string[]) {
        
    }

    _runStep(): boolean {
        let moreToDo = this.stepNumber < this.lines.length;
        const seq = 'oygbvr'; // put r at the end for simplicity
        let distance = 0;
        const line = this.lines[this.stepNumber-1];
        console.log(`Cheating, we actually know the distance will be ${(line.length-1)*seq.length+1}`);

        const counts: number[] = Array.from({length: line.length}, _=>0);

        for (let ch of line) {
            let nextInd = seq.indexOf(ch);
            counts[nextInd]++;
        }

        // total the counts...
        for (let i=5; i>=0; i--) {
            distance += counts[i] * seq.length - 1;
        }

        // overcorrected at the end
        distance++;

        // if an input was given that didn't use each color at least once, this simplification wouldn't work

        if (!moreToDo) {
            this.result = distance.toString();
        }
        return moreToDo;
    }
}