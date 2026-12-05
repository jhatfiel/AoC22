import { AoCPuzzle } from '../../lib/AoCPuzzle.js';

export class b202605 extends AoCPuzzle {
    sampleMode(): void { };
    _loadData(lines: string[]) {}

    apply(input: string, op: string): string {
        let result = '';
        switch (op.charAt(1)) {
            case '*': // multiply
                result = (Number(input)*Number(op.charAt(2))).toString();
                break;
            case '/': // integer divide
                result = Math.floor(Number(input)/Number(op.charAt(2))).toString();
                break;
            case 'o': // convert to octal
                result = Number(input).toString(8);
                break;
            case 'b': // remove last character
                result = input.substring(0, input.length-1);
                break;
            default:
                if (op.charAt(2) == '-') { // replace characters
                    result = input.replaceAll(op.charAt(1), op.charAt(4));
                } else { // append 
                    result = input + op.charAt(1);
                }
                break;
        }
        result = result.replace(/^0/, ''); // remove leading 0's
        if (result.length == 0) result = '0'; // replace empty with '0'
        if (result.length > 4) result = input;
        return result;
    }

    _runStep(): boolean {
        let moreToDo = false;
        let line = this.lines[0];
        let ops: string[] = line.split(' ');
        let frontier = new Set();
        let newFrontier = new Set(['0']);
        let level = 0;
        while (newFrontier.size) {
            level++;
            console.log(`Looking at #${level} button presses...`);
            let newFound = new Set<string>();
            newFrontier.forEach(v => frontier.add(v));

            for (let f of newFrontier) {
                //console.log(`... Modifying frontier value: ${f}`);
                for (let op of ops) {
                    let result = this.apply(f, op)
                    //console.log(`...... using op: ${op}, made ${result}`);
                    if (!frontier.has(result)) newFound.add(result);
                }
            }

            newFrontier = newFound;
        }
        if (!moreToDo) {
            let sum = 0;
            for (let result of Array.from(frontier.keys())) {
                //console.log(`Made: ${result}`);
                sum += Number(result);
            }
            this.result = sum.toString();
        }
        return moreToDo;
    }
}