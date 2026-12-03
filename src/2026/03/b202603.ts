import { AoCPuzzle } from '../../lib/AoCPuzzle.js';
import { GridParser } from '../../lib/gridParser.js';

export class b202603 extends AoCPuzzle {
    gp: GridParser;
    count = 0;
    sampleMode(): void { };

    _loadData(lines: string[]) {
        this.gp = new GridParser(lines, [/#/g]);
        console.log(lines.join('\n'));
    }

    _runStep(): boolean {
        let moreToDo = this.stepNumber < this.gp.matches.length;
        let match = this.gp.matches[this.stepNumber-1];
        let {x,y} = match;
        // easiest is to just test EVERY other match?
            // have to check dx/dy and -dx/-dy
        for (let m of this.gp.matches) {
            if (m.x < x || m.y <= y) continue; // make sure to only check potential pairs that are in the right orientation
            let x1 = m.x;
            let y1 = m.y;
            let dx = x1-x;
            let dy = y1-y;
            if (dx == 0 && dy == 0) continue;
            // check if corresponding corners are trees
            //console.log(`--compare: ${x},${y} - ${x1},${y1} - ${x-dy},${y+dx} - ${x-dx+dy},${y+dx+dy} (${dx},${dy})`);
            let x2 = x-dy;
            let y2 = y+dx;
            if (x2 < 0 || x2 >= this.gp.width ||
                y2 < 0 || y2 >= this.gp.height ||
                this.gp.grid[y2][x2] !== '#'
                ) continue;
            let x3 = x-dy+dx;
            let y3 = y+dx+dy;
            if (x3 < 0 || x3 >= this.gp.width ||
                y3 < 0 || y3 >= this.gp.height ||
                this.gp.grid[y3][x3] !== '#'
                ) continue;
            console.log(`Found: ${x},${y} - ${x1},${y1} - ${x2},${y2} - ${x3},${y3}`);
            this.count++;
        }

        if (!moreToDo) {
            // 1886 is not right
            // 1870 is not right
            this.result = this.count.toString();
        }
        return moreToDo;
    }
}