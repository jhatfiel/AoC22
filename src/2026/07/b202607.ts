import { AoCPuzzle } from '../../lib/AoCPuzzle.js';

export class b202607 extends AoCPuzzle {
    smt: string[] = [];
    names = new Set<string>();
    sampleMode(): void { };

    _loadData(lines: string[]) {
        this.smt.push(`(set-logic QF_LRA)`);
        for (let line of lines) {
            let [name, rest] = line.split(' is ');
            this.names.add(name);

            if (rest.startsWith('at')) {
                let [x, y] = rest.substring(3).split(',').map(Number);
            } else if (rest.startsWith('between')) {
                let [b1, b2] = rest.substring(8).split(' and ');
                this.names.add(b1);
                this.names.add(b2);
            } else {
                let arr = rest.split(' ');
                let [ox, oy] = arr[0].split(',').map(Number);
                let oi = arr[2];
                this.names.add(oi);
            }
        }

        this.smt.push(``);
        for (let name of this.names.values()) {
            this.smt.push(`(declare-const ${name}x Real)`);
            this.smt.push(`(declare-const ${name}y Real)`);
        }

        this.smt.push(``);
        for (let line of lines) {
            let [name, rest] = line.split(' is ');

            if (rest.startsWith('at')) {
                let [x, y] = rest.substring(3).split(',').map(Number);
                this.smt.push(`(assert (= ${name}x ${x}))`);
                this.smt.push(`(assert (= ${name}y ${y}))`);
            } else if (rest.startsWith('between')) {
                let [b1, b2] = rest.substring(8).split(' and ');
                this.smt.push(`(assert (= (* 2 ${name}x) (+ ${b1}x ${b2}x)))`);
                this.smt.push(`(assert (= (* 2 ${name}y) (+ ${b1}y ${b2}y)))`);
            } else {
                let arr = rest.split(' ');
                let [ox, oy] = arr[0].split(',').map(Number);
                let oi = arr[2];
                this.smt.push(`(assert (= ${name}x (+ ${oi}x ${ox})))`);
                this.smt.push(`(assert (= ${name}y (+ ${oi}y ${oy})))`);
            }
        }

        this.smt.push(`; Solve`);
        this.smt.push(`(check-sat)`);
        this.smt.push(`(get-model)`);
    }

    _runStep(): boolean {
        let moreToDo = false;
        if (!moreToDo) {
            this.result = `Yuck.  A Z3 day.`;
        }
        return moreToDo;
    }

    async finishAsync(): Promise<void> {
        const { init } = await import('z3-solver');
        const { Context } = await init();
        const { Solver, Real } = new Context('main');
        const solver = new Solver();

        solver.fromString(this.smt.join('\n'));
        const status = await solver.check();

        if (status !== 'sat') {
            throw new Error(`Z3 returned status ${status}`);
        }

        const model = solver.model();
        const x = model.eval(Real.const('Xx'));
        const y = model.eval(Real.const('Xy'));
        this.result = `${Number(x)},${Number(y)}`;
    }
}