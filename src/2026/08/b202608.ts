import { AoCPuzzle } from '../../lib/AoCPuzzle.js';

type Ref = {
    src: number // also the length, also the step
    pos: number
}

export class b202608 extends AoCPuzzle {
    refs: Ref[] = [];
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
        this.start += 100000000000000; // P2
        let pos = this.seed.length;
        for (let src = 0; pos < this.start + this.length; src++, pos += src) {
            this.refs.push({src, pos});
            //console.log(`Step: ${src} fills ${pos} to ${pos+src+1} with values from ${src+src} down to ${src}`);
        }
        console.log(`this.refs.length: ${this.refs.length}`);

        this.result = '';
    }

    _runStep(): boolean {
        let moreToDo = false;
        //this.start = 5;
        //this.length = 9;
        for (let i=this.start-1; i<this.start+this.length-1; i++) {
            let _i = i;
            //console.log(`Need to find out where pos ${pos} comes from...`);
            let c: string = '';
            let ndx = this.refs.length-1;
            // walk down the ref tree until we find the actual character from the original seed
            OUTER: while (!c) {
                let {pos, src} = this.refs[ndx];
                while (_i < pos || _i > pos+src+1) {
                    //console.log(`... [${ndx}]: Checking for ${pos} in ${JSON.stringify(this.refs[ndx])}`);
                    ndx--;
                    if (ndx < 0) {
                        if (_i > this.seed.length) throw new Error(`Asked for ${_i} but seed is ${this.seed}`);
                        c = this.seed.substring(_i, _i+1);
                        break OUTER;
                    }
                    pos = this.refs[ndx].pos;
                    src = this.refs[ndx].src;
                }
                //console.log(`...${_i} comes from ${JSON.stringify(this.refs[ndx])}`);
                //console.log(`...so, ${_i} should be ${_i - pos} from the end of region`);
                // calculate the new location that we should be looking at
                _i = 2*src - (_i - pos);
                //console.log(`... calculated as ${_i}`);
            }
            console.log(c);
            this.result += c;
        }
        return moreToDo;
    }
}