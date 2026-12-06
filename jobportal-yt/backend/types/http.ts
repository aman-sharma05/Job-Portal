import type { Request, Response } from "express";
import type { ParsedQs } from "qs";

export type ApiRequest<
    Body extends Record<string, unknown> = Record<string, unknown>,
    Query extends ParsedQs = ParsedQs
> = Request<Record<string, string>, unknown, Body, Query>;

export type ApiResponse = Response;
