import { Log } from './Log';

const l = new Log('queue');

interface TaskQueueItem {
    resolve: () => Promise<any>;
    reject: (reason?: any) => void;
}

export default class Queue {
    private taskQueue: TaskQueueItem[];
    private isProcessing: boolean;

    public constructor() {
        this.taskQueue = [];
        this.isProcessing = false;
    }

    /**
     * 将一个异步任务推入队列( 队列中只要有任务就会被立即执行 ), 本方法返回一个 promise 实例, 当本任务被执行后, 会将 promise 实例置为 fulfilled 状态(可能 resolve 也可能 reject )
     * @param task 异步任务
     */
    public push(task: () => Promise<any>) {
        return new Promise<void>((resolve, reject) => {
            this.taskQueue.push({
                resolve: async () => {
                    try {
                        await task.call(null);
                        resolve();
                    } catch (e) {
                        l.log('Task execute failed:', e);
                        reject(e);
                    }
                },
                reject: reject
            });
            if (!this.isProcessing) {
                this.processQueue();
            }
        });
    }

    /**
     * 清空异步任务队列, 尚未开始执行的任务会被 reject 掉, (注意: 已经正在执行的当前任务无法被取消 )
     */
    public clear() {
        const arr = this.taskQueue;
        this.taskQueue = [];
        this.isProcessing = false;
        arr.forEach((item) => {
            try {
                item.reject.call(null, 'cancel');
            } catch (error) {
                l.log('Task reject failed:', error);
            }
        });
    }

    private async processQueue() {
        this.isProcessing = true;
        while (this.taskQueue.length > 0) {
            const { resolve } = this.taskQueue.shift() || {};
            if (resolve) {
                try {
                    await resolve.call(null);
                } catch (error) {
                    l.log('Task execution failed:', error);
                }
            }
        }
        this.isProcessing = false;
    }
}

/*
const has = Object.prototype.hasOwnProperty;

export class QueueEvent {
    public readonly name: string;
    public readonly detail: any;

    public constructor(name: string, detail: any) {
        this.name = name;
        this.detail = detail;
    }
}

class CustomEventTarget {
    private readonly events: Record<string, any>;

    public constructor() {
        this.events = {};
    }

    public addEventListener(eventType: string, callback: any) {
        if (!this.events[eventType]) {
            this.events[eventType] = [];
        }
        this.events[eventType].push(callback);
    }

    public removeEventListener(eventType: string, callback: any) {
        if (this.events[eventType]) {
            this.events[eventType] = this.events[eventType].filter((cb: any) => cb !== callback);
        }
    }

    public dispatchEvent(event: QueueEvent) {
        if (this.events[event.name]) {
            this.events[event.name].forEach((callback: any) => {
                try {
                    callback.call(this, event);
                } catch (e) {
                    l.log(e);
                }
            });
        }
    }
}

export interface Options {
    concurrency?: number;
    timeout?: number;
    autostart?: boolean;
    results?: any[];
}

export default class Queue extends CustomEventTarget {
    private concurrency: number;
    private timeout: number;
    private autostart: boolean;
    private results: any[] | null;

    private pending: number;
    private session: number;
    private running: boolean;

    private jobs: any[];
    private timers: any[];

    public constructor(options: Options = {}) {
        super();
        const { concurrency = Infinity, timeout = 0, autostart = false, results = null } = options;
        this.concurrency = concurrency;
        this.timeout = timeout;
        this.autostart = autostart;
        this.results = results;
        this.pending = 0;
        this.session = 0;
        this.running = false;
        this.jobs = [];
        this.timers = [];
        this.addEventListener('error', this._errorHandler);
    }

    public _errorHandler(evt: QueueEvent) {
        this.end(evt.detail?.error);
    }

    public pop() {
        return this.jobs.pop();
    }

    public shift() {
        return this.jobs.shift();
    }

    public indexOf(searchElement: any, fromIndex?: number) {
        return this.jobs.indexOf(searchElement, fromIndex);
    }

    public lastIndexOf(searchElement: any, fromIndex?: number) {
        if (fromIndex !== undefined) return this.jobs.lastIndexOf(searchElement, fromIndex);
        return this.jobs.lastIndexOf(searchElement);
    }

    public slice(start?: number, end?: number) {
        this.jobs = this.jobs.slice(start, end);
        return this;
    }

    public reverse() {
        this.jobs.reverse();
        return this;
    }

    public push(...workers: any[]) {
        const methodResult = this.jobs.push(...workers);
        if (this.autostart) this._start();
        return methodResult;
    }

    public unshift(...workers: any[]) {
        const methodResult = this.jobs.unshift(...workers);
        if (this.autostart) this._start();
        return methodResult;
    }

    public splice(start: number, deleteCount: number, ...workers: any[]) {
        this.jobs.splice(start, deleteCount, ...workers);
        if (this.autostart) this._start();
        return this;
    }

    public get length() {
        return this.pending + this.jobs.length;
    }

    public start(callback: any) {
        if (this.running) throw new Error('already started');
        let awaiter;
        if (callback) {
            this._addCallbackToEndEvent(callback);
        } else {
            awaiter = this._createPromiseToEndEvent();
        }
        this._start();
        return awaiter;
    }

    private _start() {
        this.running = true;
        if (this.pending >= this.concurrency) {
            return;
        }
        if (this.jobs.length === 0) {
            if (this.pending === 0) {
                this.done();
            }
            return;
        }
        const job = this.jobs.shift();
        const session = this.session;
        const timeout = (job !== undefined) && has.call(job, 'timeout') ? job.timeout : this.timeout;
        let once = true;
        let timeoutId: any = null;
        let didTimeout = false;
        let resultIndex: any = null;
        const next = (error?: any, ...result: any[]) => {
            if (once && this.session === session) {
                once = false;
                this.pending--;
                if (timeoutId !== null) {
                    this.timers = this.timers.filter(tID => tID !== timeoutId);
                    clearTimeout(timeoutId);
                }
                if (error) {
                    this.dispatchEvent(new QueueEvent('error', { error, job }));
                } else if (!didTimeout) {
                    if (resultIndex !== null && this.results !== null) {
                        this.results[resultIndex] = [...result];
                    }
                    this.dispatchEvent(new QueueEvent('success', { result: [...result], job }));
                }
                if (this.session === session) {
                    if (this.pending === 0 && this.jobs.length === 0) {
                        this.done();
                    } else if (this.running) {
                        this._start();
                    }
                }
            }
        };
        if (timeout) {
            timeoutId = setTimeout(() => {
                didTimeout = true;
                this.dispatchEvent(new QueueEvent('timeout', { next, job }));
                next();
            }, timeout);
            this.timers.push(timeoutId);
        }
        if (this.results != null) {
            resultIndex = this.results.length;
            this.results[resultIndex] = null;
        }
        this.pending++;
        this.dispatchEvent(new QueueEvent('start', { job }));
        job.promise = job(next);
        if (job.promise !== undefined && typeof job.promise.then === 'function') {
            job.promise.then(function(result: any) {
                return next(undefined, result);
            }).catch(function(err: any) {
                return next(err || true);
            });
        }
        if (this.running && this.jobs.length > 0) {
            this._start();
        }
    }

    public stop() {
        this.running = false;
    }

    public end(error?: any) {
        this.clearTimers();
        this.jobs.length = 0;
        this.pending = 0;
        this.done(error);
    }

    public clearTimers() {
        this.timers.forEach((timer: any) => {
            // eslint-disable-next-line orion-os/timer-clear
            clearTimeout(timer);
        });
        this.timers = [];
    }

    private _addCallbackToEndEvent(cb: any) {
        const onend = (evt: any) => {
            this.removeEventListener('end', onend);
            cb(evt.detail?.error, this.results);
        };
        this.addEventListener('end', onend);
    }

    private _createPromiseToEndEvent() {
        return new Promise((resolve, reject) => {
            this._addCallbackToEndEvent((error?: any, results?: any) => {
                if (error) reject(error);
                else resolve(results);
            });
        });
    }

    public done(error?: any) {
        this.session++;
        this.running = false;
        this.dispatchEvent(new QueueEvent('end', { error }));
    }
}
*/
