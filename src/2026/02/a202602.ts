import { AoCPuzzle } from '../../lib/AoCPuzzle.js';

export class a202602 extends AoCPuzzle {
    sampleMode(): void { };

    _loadData(lines: string[]) {
        
    }

    _runStep(): boolean {
        let moreToDo = this.stepNumber < this.lines.length;
        const seq = 'roygbv';
        let ind = 0;
        let distance = 0;
        const line = this.lines[this.stepNumber-1];
        for (let ch of line) {
            let nextInd = seq.indexOf(ch);
            if (nextInd === ind) distance += seq.length;
            else if (nextInd > ind) distance += nextInd-ind;
            else distance += seq.length - (ind-nextInd);

            ind = nextInd;
        }
        if (!moreToDo) {
            this.result = distance.toString();
        }
        return moreToDo;
    }
}