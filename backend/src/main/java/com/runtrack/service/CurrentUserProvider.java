package com.runtrack.service;

/** Ponto unico de acesso ao usuario atual; sera trocado pelo usuario autenticado quando houver login. */
public interface CurrentUserProvider {

    Long currentUserId();
}
