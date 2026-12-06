import { AoCPuzzle } from '../../lib/AoCPuzzle.js';

export class a202606 extends AoCPuzzle {
    connections: Set<number>[] = [];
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
                fromNode = new Set<number>();
                this.connections[fromId] = fromNode;
            }
            //console.log(`... to: ${toStr}`);
            let toArr = toStr.split(',').map(Number);
            for (let toId of toArr) {
                let toNode = this.connections[toId];
                //console.log(`...... toId: ${toId}`);
                if (toNode == undefined) {
                    toNode = new Set<number>();
                    this.connections[toId] = toNode;
                }
                toNode.add(fromId);
                fromNode.add(toId);
                this.active.add(toId);
            }
        }
    }

    _runStep(): boolean {
        let moreToDo = false;

        let level=1;
        while (true) {
            //console.log(`loop: ${level}`);
            level++;
            //console.log('Active: ', Array.from(this.active.values()));
            let shell = new Set<number>();
            for (let nodeId = 0; nodeId < this.connections.length; nodeId++) {
                //console.log(`Inspecting ${nodeId}`);
                let node = this.connections[nodeId];
                if (node == undefined) continue;
                let len = Array.from(node.values()).filter(id => this.active.has(id)).length;
                //console.log(`...len=${len}`);
                if (len > 1 && len < 4) {
                    //console.log(`...nodeId: ${nodeId} has ${len} connections - so it's a shell`);
                    shell.add(nodeId);
                }
            }
            if (shell.size == 0) break;
            // if (shell.has(1) || shell.has(2) || shell.has(3)) {
            //     // output dot
            //     console.log(`strict graph {`);
            //     console.log(`  graph [ layout=neato]`);
            //     for (let i=0; i<this.connections.length; i++) {
            //         let c = this.connections[i];
            //         if (!c) continue;
            //         console.log(`  ${i} -- ${Array.from(c.values()).join(' ')}`);
            //     }
            //     console.log(`}`);
            //     break;
            // }
            //console.log('Shell: ', Array.from(shell.values()).filter(id=>id==1||id==2||id==3));
            Array.from(shell.values()).forEach(id => this.active.delete(id));
        }

        console.log('Active: ', Array.from(this.active.values()));

        if (!moreToDo) {
            this.result = Array.from(this.active.values())[0].toString();
        }
        return moreToDo;
    }
}