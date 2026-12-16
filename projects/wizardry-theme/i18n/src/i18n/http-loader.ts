import { HttpClient } from "@angular/common/http"
import { Injectable } from "@angular/core"
import { TranslocoLoader, Translation } from "@jsverse/transloco"
import { Observable } from "rxjs"

@Injectable({ providedIn: "root" })
export class TranslocoHttpLoader implements TranslocoLoader {
  constructor(private readonly http: HttpClient) {}

  /* For some reason does not compile in Jenkins if you set return as Observable<Translation> */
  public getTranslation(lang: string) {
    return this.http.get<Translation>(`./assets/i18n/${lang}.json`)
  }
}
