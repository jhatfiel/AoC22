import { AoCPuzzle } from '../../lib/AoCPuzzle.js';
import { GridParser } from '../../lib/gridParser.js';

export class a202603 extends AoCPuzzle {
    gp: GridParser;
    count = 0;
    sampleMode(): void { };

    _loadData(lines: string[]) {
        this.gp = new GridParser(lines, [/#/g]);
    }

    _runStep(): boolean {
        let moreToDo = this.stepNumber < this.gp.matches.length;
        let match = this.gp.matches[this.stepNumber-1];
        let {x,y} = match;
        for (let w=1; w<this.gp.width-x; w++) {
            if (y+w < this.gp.height
                && this.gp.grid[y][x+w] == '#'
                && this.gp.grid[y+w][x] == '#'
                && this.gp.grid[y+w][x+w] == '#'
            ) {
                this.count++;
            }
        }
        if (!moreToDo) {
            this.result = this.count.toString();
        }
        return moreToDo;
    }
}