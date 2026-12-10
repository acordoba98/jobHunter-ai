import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { catchError, defer, finalize, map, Observable, of } from 'rxjs';
import { ClaudeMessage, ClaudeResponse, Job, UserProfile } from '../models/job.model';

@Injectable({ providedIn: 'root' })
export class AiService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:3000/api/chat';

  private _isGenerating = signal(false);
  private _error = signal<string | null>(null);

  readonly isGenerating = this._isGenerating.asReadonly();
  readonly error = this._error.asReadonly();

  generateCV(profile: UserProfile, job: Job): Observable<string | null> {
    const system =
      'Eres un experto en selección de personal del sector tecnológico en España. ' +
      'Adaptas CVs a ofertas concretas. ' +
      'La única fuente de información es el CV base del candidato: no inventes ni añadas experiencia, empresas, fechas, estudios, cifras ni tecnologías que no aparezcan en él. ' +
      'Puedes elegir, reordenar y reformular lo que ya está para destacar lo más relevante para la oferta, y omitir lo que no aporte. ' +
      'Mantén exactamente los datos de contacto, las empresas y las fechas. ' +
      'El resultado debe caber en 2 páginas (unas 600 palabras como máximo). ' +
      'Respondes solo con el CV, en español, en texto plano, sin Markdown (sin asteriscos ni almohadillas).';

    const prompt =
      `Adapta el CV de este candidato a la oferta, destacando lo más relevante para ella.\n\n` +
      `PERFIL:\n${this.profileToText(profile)}\n\n` +
      `OFERTA:\n${this.jobToText(job)}`;

    return this.callApi([{ role: 'user', content: prompt }], system);
  }

  generateCoverLetter(profile: UserProfile, job: Job): Observable<string | null> {
    const system =
      'Eres un experto en selección de personal del sector tecnológico en España. ' +
      'Escribes cartas de presentación personales, directas y sin frases hechas. ' +
      'La única fuente de información sobre el candidato es su CV base: no inventes experiencia, logros ni tecnologías que no aparezcan en él. ' +
      'Conecta lo más relevante de su trayectoria con la oferta concreta. ' +
      'Respondes solo con la carta, en español, en texto plano, sin Markdown.';

    const prompt =
      `Escribe una carta de presentación de máximo 3 párrafos para esta oferta.\n\n` +
      `PERFIL:\n${this.profileToText(profile)}\n\n` +
      `OFERTA:\n${this.jobToText(job)}`;

    return this.callApi([{ role: 'user', content: prompt }], system);
  }

  private callApi(messages: ClaudeMessage[], system?: string): Observable<string | null> {
    return defer(() => {
      this._isGenerating.set(true);
      this._error.set(null);
      return this.http.post<ClaudeResponse>(this.API_URL, { messages, system });
    }).pipe(
      map((res) => res.content[0]?.text ?? ''),
      catchError(() => {
        this._error.set('No se pudo generar el documento. Inténtalo de nuevo.');
        return of(null);
      }),
      finalize(() => this._isGenerating.set(false)),
    );
  }

  private profileToText(p: UserProfile): string {
    return [
      `Nombre: ${p.name}`,
      `Título: ${p.title}`,
      `Email: ${p.email}`,
      `Teléfono: ${p.phone}`,
      `Localidad: ${p.location}`,
      '',
      'CV BASE DEL CANDIDATO:',
      p.baseCV,
    ].join('\n');
  }

  private jobToText(j: Job): string {
    return [
      `Puesto: ${j.title}`,
      `Empresa: ${j.company}`,
      `Ubicación: ${j.location}`,
      `Tecnologías: ${j.tags.join(', ')}`,
    ].join('\n');
  }
}
