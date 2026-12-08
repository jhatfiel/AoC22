import { AoCPuzzle } from '../../lib/AoCPuzzle.js';

export class b202608 extends AoCPuzzle {
    seed = '';
    start: number = 0;
    length: number = 0;
    sampleMode(): void { };

    _loadData(lines: string[]) {
        this.seed = lines[0].split(': ')[1];
        this.start = Number(lines[1].split(': ')[1]);
        this.length = Number(lines[2].split(': ')[1]);
        console.log(this.seed);
        console.log(this.start);
        console.log(this.length);
        this.start = 1000000;
        let step = 1;
        while (this.seed.length < this.start+this.length) {
            let sub = this.seed.substring(step-1, step-1+step);
            console.log(`seed=${this.seed.length}, step=${step}, sub=${sub}`);
            this.seed += sub.split('').reverse().join('');
            step++;
        }
        this.result = this.seed.substring(this.start-1, this.start-1+this.length);
    }

    _runStep(): boolean {
        let moreToDo = false;
        return moreToDo;
    }
}