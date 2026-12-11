import { AoCPuzzle } from '../../lib/AoCPuzzle.js';
import DRange from 'drange';

export class b202611 extends AoCPuzzle {
    range = new DRange(2026);
    reg = [2026];
    sampleMode(): void { };

    _loadData(lines: string[]) {
        
    }

    _runStep(): boolean {
        // initialize this.range while implementing so it's always correct
        this.range = new DRange();
        this.reg.forEach(n => this.range.add(n));



        // real code
        let moreToDo = this.stepNumber < this.lines.length;
        let line = this.lines[this.lines.length-this.stepNumber];
        console.log(`========== ${(this.lines.length-this.stepNumber).toString().padStart(3)}: ${line}`);// length=${this.reg.length} ranges=${this.range.numbers().length}`);
        let arr = line.split(' ');
        console.log(`RAN: ${this.range.numbers().sort().join(', ')}`);
        let checkVal: number|undefined = undefined;
        let lt = false;
        let gt = false;
        let cond: undefined|((n: number)=>boolean) = undefined;
        if (arr.length > 5) {
            checkVal = Number(arr[8]);
            if (arr[7] == '<') { lt = true; cond = (n: number) => n < checkVal!; }
            else               { gt = true; cond = (n: number) => n > checkVal!; }
        }

        let newRange = new DRange();
        for (let sr of this.range.subranges()) {
            console.log(`Subrange: ${sr.low}-${sr.high}`);
            // update low and high according to instruction
            let a1 = arr[2];
            let a2 = arr[4];
            let {low, high} = sr;
            if (a1 == 'acc') {
                low -= Number(a2)
                high -= Number(a2)
            } else {
                low = Number(a1) - low;
                high = Number(a1) - high;
                if (low > high) {let x=low; low = high; high = x; }
            }
            if (cond) {
                console.log(`... conditional ${lt?'<':'>'} ${checkVal} - could have come from ${low} to ${high}`);
                let r = new DRange(low, high);
                if (lt) r.intersect(Number.MIN_SAFE_INTEGER, checkVal!-1);
                else    r.intersect(checkVal!+1, Number.MAX_SAFE_INTEGER);
                let srArr = r.subranges();
                if (srArr.length) {
                    console.log(`... intersect says: ${srArr[0].low}-${srArr[0].high}`);
                    newRange.add(srArr[0].low, srArr[0].high);
                } else {
                    console.log(`... intersect says NO MATCH!`);
                }
                let reversedCV = checkVal!;
                if (a1 == 'acc') reversedCV += Number(a2);
                else             reversedCV = Number(a1) - reversedCV;
                console.log(`... reversedCV = ${reversedCV}`);
                r = new DRange(sr.low, sr.high);
                if (lt) r.intersect(checkVal!, Number.MAX_SAFE_INTEGER);
                else    r.intersect(Number.MIN_SAFE_INTEGER, checkVal!);
                srArr = r.subranges();
                if (srArr.length) {
                    console.log(`... original values say: ${srArr[0].low}-${srArr[0].high}`);
                    newRange.add(srArr[0].low, srArr[0].high);
                } else {
                    console.log(`... original values says NO MATCH!`);
                }
            } else {
                console.log(`... must have come from ${low}-${high}`);
                newRange.add(low, high);
            }

            /*
            if (cond)  {
                let nr = new DRange(range.low, range.high);
                if (lt) nr.subtract(checkVal!+1, Number.MAX_SAFE_INTEGER);
                if (gt) nr.subtract(Number.MIN_SAFE_INTEGER, checkVal!-1);
                if (nr.subranges().length) console.log(`... could have kept ${nr.subranges()[0]?.low}-${nr.subranges()[0]?.high}`);
                else console.log('... nothing to keep!');
                nr.subranges().forEach(sr => newRange.add(sr.low, sr.high));
            }
            let a1 = arr[2];
            let a2 = arr[4];
            let {low, high} = range;
            if (a1 == 'acc') {
                low -= Number(a2)
                high -= Number(a2)
            } else {
                low = Number(a1) - low;
                high = Number(a1) - high;
            }
            let nr = new DRange(low, high);
            console.log(`... prev range would have been ${low}-${high}`);
            if (cond && (!cond(low) || !cond(high))) {
                console.log(`...... BUT WE HAVE TO ADJUST`);
                //let crossover = (a1=='acc')?:;
                console.log(`......... crossover point=${a1} or ${a2}`);
            }
            newRange.add(low<high?low:high, low<high?high:low);
            */
        }
        console.log(`Using simple range manipulation, new ranges: `);
        console.log(newRange.numbers().sort().join(', '));
        this.range = newRange;

        console.log('----------');
        console.log(`REG: ${this.reg.join(', ')}`);
        let newReg = new Set<number>;
        for (let r of this.reg) {
            let prevR = r;
            let a1 = arr[2];
            let a2 = arr[4];
            if (a1 == 'acc') prevR -= Number(a2);
            else prevR = Number(a1) - r;
            if (checkVal !== undefined) {
                // we have condition
                // if the prev value passes the condition, add it
                if ((arr[7] == '>' && prevR > checkVal) || (arr[7] == '<' && prevR < checkVal)) {
                    console.log(`${r} ... PV could have come from ${prevR}`);
                    newReg.add(prevR);
                    //this.range.add(prevR);
                }
                // if the current value does not passes the condition, add it
                if ((arr[7] == '>' && r <= checkVal) || (arr[7] == '<' && r >= checkVal)) {
                    console.log(`${r} ... CV could have stayed the same ${r}`);
                    newReg.add(r);
                    //this.range.add(r);
                } else {
                    this.range.subtract(r);
                }
            } else {
                // no conditions, that's the path it must have taken
                newReg.add(prevR);
                //this.range.subtract(r);
                //this.range.add(prevR);
                console.log(`${r} ... could only have come from: ${prevR}`);
            }
        }
        this.reg = Array.from(newReg).sort();
        console.log(`Using precise registry entries, new registers:`);
        console.log(this.reg.join(', '));
        if (!moreToDo) {
            console.log(this.reg);
            this.result = this.reg.length.toString();
        }
        return moreToDo;
    }
}