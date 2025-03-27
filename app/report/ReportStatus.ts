/**
 * ReportStatus
 */

export class ReportStatus {
    public event: string;
    public currentResult: string;
    public nextTaskname: string;
    public nextTaskalias: string;
    public nextTaskfeatureId: number;

    public constructor() {
        this.event = '';
        this.currentResult = 'task_finish';
        this.nextTaskalias = '';
        this.nextTaskname = '';
        this.nextTaskfeatureId = 0;
    }

    public toObject = (): any => {
        return {
            event: this.event,
            data: {
                currentResult: this.currentResult,
                nextTask: {
                    alias: this.nextTaskalias,
                    featureId: this.nextTaskfeatureId,
                    name: this.nextTaskname
                }
            }
        };
    };
}
