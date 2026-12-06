import { AoCPuzzle } from '../../lib/AoCPuzzle.js';

type Node = {
    x?: number
    y?: number
}

const nodeToStr = (n: Node) => `${n.x},${n.y}`;

export class b202606 extends AoCPuzzle {
    nodes: Node[] = [];
    connections: number[][] = [];
    active = new Set<number>();
    sampleMode(): void { };

    _loadData(lines: string[]) {
        for (let line of lines) {
            let [fromStr,toStr] = line.split('-');
            let fromId = Number(fromStr);
            //console.log(`from: ${fromId}`);
            this.active.add(fromId);
            let fromNode = this.connections[fromId];
            if (fromNode == undefined) {
                fromNode = [];
                this.connections[fromId] = fromNode;
            }
            //console.log(`... to: ${toStr}`);
            let toArr = toStr.split(',').map(Number);
            for (let toId of toArr) {
                let toNode = this.connections[toId];
                //console.log(`...... toId: ${toId}`);
                if (toNode == undefined) {
                    toNode = [];
                    this.connections[toId] = toNode;
                }
                toNode.push(fromId);
                fromNode.push(toId);
                this.active.add(toId);
            }
        }
        this.nodes = Array.from({length: this.connections.length}, _ => ({}));
    }

    _runStep(): boolean {
        let moreToDo = false;
        this.nodes[1] = {x:47, y:30};
        this.nodes[2] = {x:29, y:59};
        this.nodes[3] = {x:56, y:35};

        let level=1;
        let shell = new Set<number>();
        while (true) {
            shell = new Set<number>();
            //console.log('Active: ', Array.from(this.active.values()));
            for (let nodeId = 0; nodeId < this.connections.length; nodeId++) {
                //console.log(`Inspecting ${nodeId}`);
                let conn = this.connections[nodeId];
                if (conn == undefined) continue;
                let len = conn.filter(id => this.active.has(id)).length;
                //console.log(`...len=${len}`);
                if (len > 1 && len < 4) {
                    //console.log(`...nodeId: ${nodeId} has ${len} connections - so it's a shell`);
                    shell.add(nodeId);
                }
            }
            if (shell.size == 0) break;
            console.log(`Loop ${level}, shell has ${shell.size} nodes around it`);
            level++;
            if (shell.has(2026)) {
                console.log(`...Has node: 2026`);
            }
            if (shell.has(1) && shell.has(3)) {
                if (shell.has(1)) console.log(`...Has node: 1`);
                if (shell.has(3)) console.log(`...Has node: 3`);
                // break here and do some manual work, then finish it
                break;
            }
            Array.from(shell.values()).forEach(id => this.active.delete(id));
        }

        // find loop, starting with 1
        let id=1;
        let prevId = this.connections[1].filter(c => shell.has(c))[1];
        // 1 is on the top, 3 is on the right
        let dir = 0;
        let topRow: number[] = [];

        do {
            let conn = this.connections[id].filter(c=>this.active.has(c));
            let shellConn = this.connections[id].filter(c => shell.has(c));
            let keepId = id;
            id = shellConn.filter(c => c !== prevId)[0];
            prevId = keepId;
            //console.log(nodeToStr(this.nodes[prevId]));
            // update locations and pointers
            if (conn.length == 2) {
                // corner
                console.log(`CORNER!! ${dir}`);
                switch (dir) {
                    case 0:
                        this.nodes[id].x = this.nodes[prevId].x;
                        this.nodes[id].y = this.nodes[prevId].y!+1;
                        break;
                    case 1:
                        this.nodes[id].x = this.nodes[prevId].x!-1;
                        this.nodes[id].y = this.nodes[prevId].y;
                        break;
                    case 2:
                        this.nodes[id].x = this.nodes[prevId].x;
                        this.nodes[id].y = this.nodes[prevId].y!-1;
                        break;
                    case 3:
                        this.nodes[id].x = this.nodes[prevId].x!+1;
                        this.nodes[id].y = this.nodes[prevId].y;
                        break;
                }
                dir++;
                if (dir == 4) dir = 0;
            } else {
                switch (dir) {
                    case 0:
                        topRow.push(prevId);
                        this.nodes[id].x = this.nodes[prevId].x!+1;
                        this.nodes[id].y = this.nodes[prevId].y;
                        break;
                    case 1:
                        this.nodes[id].x = this.nodes[prevId].x;
                        this.nodes[id].y = this.nodes[prevId].y!+1;
                        break;
                    case 2:
                        this.nodes[id].x = this.nodes[prevId].x!-1;
                        this.nodes[id].y = this.nodes[prevId].y;
                        break;
                    case 3:
                        this.nodes[id].x = this.nodes[prevId].x;
                        this.nodes[id].y = this.nodes[prevId].y!-1;
                        break;
                }
            }
        } while (id !==1 );

        Array.from(shell.values()).forEach(id => this.active.delete(id));

        // shell is set, step down each row by checking the topRow
        OUTER: while (true) {
            console.log(`----------------------------------`);
            console.log(`top row: ${topRow.length} long: ${topRow.join(',')}`);
            let newTopRow: number[] = [];
            for (let id of topRow) {
                this.active.delete(id);
                let node = this.nodes[id];
                let bId = this.connections[id].filter(n => this.active.has(n))[0];
                console.log(`looking at ${id}, connections=${this.connections[id]}... selecting ${this.connections[id].filter(n => this.active.has(n))}`);
                let bNode = this.nodes[bId];
                this.active.delete(bId);
                bNode.x = node.x;
                bNode.y = node.y!+1;
                newTopRow.push(bId);
                if (bId == 2026) {
                    console.log(nodeToStr(bNode));
                    break OUTER;
                }
            }

            topRow = newTopRow;
        }

        if (!moreToDo) {
            this.result = 'Result';
        }
        return moreToDo;
    }
}