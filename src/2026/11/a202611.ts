import { AoCPuzzle } from '../../lib/AoCPuzzle.js';

export class a202611 extends AoCPuzzle {
    //reg = 2026;
    reg = 412;
    sampleMode(): void { };

    _loadData(lines: string[]) {
        
    }

    _runStep(): boolean {
        let moreToDo = this.stepNumber < this.lines.length;
        let line = this.lines[this.stepNumber-1];    
        console.log(line);
        let arr = line.split(' ');
        let doit = true;
        if (arr.length > 4) {
            let v = Number(arr[8]);
            if (arr[7] == '<' && this.reg >= v) doit = false;
            if (arr[7] == '>' && this.reg <= v) doit = false;
        }
        console.log(`reg=${this.reg}... doit=${doit}`);
        if (doit) {
            let a1 = arr[2];
            let a2 = arr[4];
            if (a1 == 'acc') this.reg += Number(a2);
            else this.reg = Number(a1) - this.reg;
        }
        console.log(`...new reg=${this.reg}`);
        if (!moreToDo) {
            this.result = this.reg.toString();
        }
        return moreToDo;
    }
}