import { Component, OnInit, Output, Input, EventEmitter } from '@angular/core';
import * as moment from 'moment';
import { CommonService } from 'src/app/services/common.service';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-collapsible-list',
    templateUrl: './collapsible-list.component.html',
    styleUrls: ['./collapsible-list.component.scss'],
    imports: [RouterLink]
})
export class CollapsibleListComponent implements OnInit {

  @Output() hasBeenDeleted: EventEmitter<number> = new EventEmitter();
  @Input() level: number;
  @Input() id: number | string;
  public by: string;
  public kids: any[];
  public text: string;
  public time: string;
  public isActivated: boolean;
  public hasCommentTree: boolean;

  constructor(private _api: CommonService) {}

  ngOnInit() {
    this.isActivated = false;
    this.hasCommentTree = false;
    this._api.getCommentTree(this.id).subscribe(
      data => {
        Object.assign(this, data);
        if (data && data.deleted) {
          this.hasBeenDeleted.emit(this.id as number);
        }
        this.time = moment.unix(+this.time).fromNow();
        this.hasCommentTree = true;
      },
      error => console.log(error)
    );
  }

  onDeleted(comment_id: any) {
    if (this.kids) {
      this.kids.splice(this.kids.indexOf(comment_id), 1);
    }
  }

  toggleActivate() {
    this.isActivated = !this.isActivated;
  }

}
