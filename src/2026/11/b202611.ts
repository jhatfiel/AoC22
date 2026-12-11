import { AoCPuzzle } from '../../lib/AoCPuzzle.js';

export class b202611 extends AoCPuzzle {
    reg = [2026];
    sampleMode(): void { };

    _loadData(lines: string[]) {
        
    }

    _runStep(): boolean {
        let moreToDo = this.stepNumber < this.lines.length;
        let line = this.lines[this.lines.length-this.stepNumber];
        console.log(`${(this.lines.length-this.stepNumber).toString().padStart(3)}: ${line} length=${this.reg.length}`);
        let arr = line.split(' ');
        console.log(this.reg.join(', '));
        let checkVal: number|undefined = undefined;
        if (arr.length > 5) {
            checkVal = Number(arr[8]);
        }
        let newReg = new Set<number>;
        for (let r of this.reg) {
            let prevR = r;
            let a1 = arr[2];
            let a2 = arr[4];
            if (a1 == 'acc') prevR -= Number(a2);
            else prevR = Number(a1) - r;
            if (checkVal !== undefined) {
                // we have condition
                // if the prev value passes the condition, add it
                if ((arr[7] == '>' && prevR > checkVal) || (arr[7] == '<' && prevR < checkVal)) {
                    console.log(`${r} ... could have come from ${prevR}`);
                    newReg.add(prevR);
                } 
                // if the current value does not passes the condition, add it
                if ((arr[7] == '>' && r <= checkVal) || (arr[7] == '<' && r >= checkVal)) {
                    console.log(`${r} ... could have stayed the same ${r}`);
                    newReg.add(r);
                }
            } else {
                // no conditions, that's the path it must have taken
                newReg.add(prevR);
                console.log(`${r} ... could only have come from: ${prevR}`);
            }
        }
        this.reg = Array.from(newReg);
        if (!moreToDo) {
            console.log(this.reg);
            this.result = this.reg.length.toString();
        }
        return moreToDo;
    }
}