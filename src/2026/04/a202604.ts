import { AoCPuzzle } from '../../lib/AoCPuzzle.js';

export class a202604 extends AoCPuzzle {
    total = 0;
    sampleMode(): void { };

    _loadData(lines: string[]) {
        
    }

    _runStep(): boolean {
        let moreToDo = this.stepNumber < this.lines.length;
        let line = this.lines[this.stepNumber-1];
        console.log(`Checking: ${line}`);
        // find length that might work first?
        OUTER: for (let len=1; len<=line.length; len++) {
            // step through each offset and make sure they are the same character (or ?)
            console.log(`... Trying len=${len}`);
            LEN_LOOP: for (let i=1; i<=len; i++) {
                console.log(`...... Checking index ${i}`);
                let m: string|undefined = undefined;
                for (let p=i; p<=line.length; p += len) {
                    const ch = line.charAt(p-1);
                    if (ch == '?') continue;
                    if (m && ch !== m) {
                        // FAIL!
                        console.log(`Whoops, length ${len}, index: ${i} doesn't match at position ${p}`);
                        continue OUTER;
                    }
                    m = ch;
                }
            }
            // made it all the way through?
            console.log(`FOUND MATCH ${len}!`);
            this.total += len;
            break;
        }
        if (!moreToDo) {
            this.result = this.total.toString();
        }
        return moreToDo;
    }
}