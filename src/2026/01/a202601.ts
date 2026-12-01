import { AoCPuzzle } from '../../lib/AoCPuzzle';

export class a202601 extends AoCPuzzle {
    ids: Map<number, number> = new Map();
    sampleMode(): void { };

    _loadData(lines: string[]) { }

    _runStep(): boolean {
        let moreToDo = this.stepNumber < this.lines.length;
        const idx = this.stepNumber - 1;
        const current = Number(this.lines[idx]);

        let cnt = this.ids.get(current) ?? 0;
        this.ids.set(current, cnt+1);

        if (!moreToDo) {
            let idList: number[][] = Array.from(this.ids.entries()).sort((a,b) => b[1] - a[1]);

            let max = idList.slice(0,3).reduce((total, entry) => total*entry[0], 1);
            console.log(`Part 1: ${max}`)

            let min = idList.slice(-3).reduce((total, entry) => total*entry[0], 1);
            console.log(`Part 2: ${min}`)
            this.result = min.toString();
        }
        return moreToDo;
    }
}