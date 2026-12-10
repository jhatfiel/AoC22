import { AoCPuzzle } from '../../lib/AoCPuzzle.js';

type Region = {
    width: number
    height: number
    grids: string[][][]
}

export class a202610 extends AoCPuzzle {
    regions: Region[] = [];
    sampleMode(): void { };

    _loadData(lines: string[]) {
        let lineNum = 0;
        while (lineNum < lines.length) {
            // first line, figure out width of each section
            let startLine = lines[lineNum+1];
            let arr = startLine.split('@');
            let numGrids = arr.length-1;
            let width = arr[1].length+2;
            let height = 0;
            let grids: string[][][] = Array.from({length: numGrids}, _ => []);
            while (lines[lineNum]) {
                let line = lines[lineNum].replaceAll(/[@S]/g, '.');
                for (let i=0; i<numGrids; i++) {
                    grids[i].push(line.substring(i*(width-1), (i+1)*(width-1)+1).split(''));
                }
                lineNum++;
                height++;
            }
            lineNum++;
            this.regions.push({width, height, grids});
        }

        // for (let regionNum=0; regionNum<this.regions.length; regionNum++) {
        //     let region = this.regions[regionNum];
        //     console.log(`Region #${regionNum}, width=${region.width}, height=${region.height}`);
        //     for (let gridNum=0; gridNum<region.grids.length; gridNum++) {
        //         console.log(`Grid #${gridNum}`);
        //         let grid = region.grids[gridNum];
        //         for (let y=0; y<region.height; y++) {
        //             console.log(grid[y].join(''));
        //         }
        //     }
        // }
    }

    shortestPath(grid: string[][][], width: number, height: number): number {
        const ng = grid.length;
        let steps = 0;
        let visited = new Set<string>();
        let start = '', goal = '';
        for (let i=0; i<ng; i++) {
            start += '1,1;';
            goal += `${width-2},${height-2};`;
        }

        let frontier = new Set([start]);

        while (frontier.size) {
            let newFrontier = new Set<string>();
            steps++;
            for (let cell of frontier.values()) {
                // console.log(`${steps.toString().padStart(2)}: Looking at ${cell}`);
                visited.add(cell);
                let keys = cell.split(';');
                let x: number[] = keys.map(k => Number(k.split(',')[0]));
                let y: number[] = keys.map(k => Number(k.split(',')[1]));

                for (let d of [[-1,0],[0,-1],[1,0],[0,1]]) {
                    let newKey = '';
                    let canMove = false;
                    for (let gi=0; gi<ng; gi++) {
                        if (grid[gi][y[gi]+d[1]][x[gi]+d[0]] == '.') {
                            canMove = true;
                        }
                    }

                    if (canMove) {
                        for (let gi=0; gi<ng; gi++) {
                            newKey += `${x[gi]+d[0]},${y[gi]+d[1]};`;
                        }
                        if (!visited.has(newKey)) {
                            // console.log(`${steps.toString().padStart(2)}: Can move to ${newKey} (and it's new!)`);
                            newFrontier.add(newKey);
                        }
                        if (newKey == goal) return steps;
                    }
                }
            }
            
            frontier = newFrontier;
        }

        return steps;
    }

    _runStep(): boolean {
        let moreToDo = false;
        let total = 1;
        for (let regionNum=0; regionNum<this.regions.length; regionNum++) {
            let region = this.regions[regionNum];
            let dSum = 0;
            console.log(`Region #${regionNum}, width=${region.width}, height=${region.height}`);
            for (let gridNum=0; gridNum<region.grids.length; gridNum++) {
                let distance = this.shortestPath([region.grids[gridNum]], region.width, region.height);
                console.log(`distance = ${distance}`);
                dSum += distance;
            }
            //this.shortestPath(region.grids, region.width, region.height);
            console.log(`dSum = ${dSum}`);
            total *= dSum;
        }

        if (!moreToDo) {
            this.result = total.toString();
        }
        return moreToDo;
    }
}