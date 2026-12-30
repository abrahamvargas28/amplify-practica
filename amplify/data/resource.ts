import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

/*== Tabla Todo ===========================================================
Crea una tabla "Todo" con un campo "content". La regla de autorización de
abajo (allow.owner + userPool) exige que el usuario haya iniciado sesión con
Cognito, y cada Todo queda firmado por su dueño: SOLO ese dueño puede crear,
leer, editar o borrar sus propios registros. No hay acceso de invitado.
=========================================================================*/
const schema = a.schema({
  Todo: a
    .model({
      content: a.string(),
    })
    // allow.owner(): cada Todo queda "firmado" por el usuario que lo crea,
    // y SOLO ese dueño puede leerlo, editarlo o borrarlo. Nadie más lo ve.
    .authorization((allow) => [allow.owner()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    // userPool: exige que el usuario haya iniciado sesión (Cognito).
    // Se acabó el acceso de invitado anónimo.
    defaultAuthorizationMode: 'userPool',
  },
});

/*== STEP 2 ===============================================================
Go to your frontend source code. From your client-side code, generate a
Data client to make CRUDL requests to your table. (THIS SNIPPET WILL ONLY
WORK IN THE FRONTEND CODE FILE.)

Using JavaScript or Next.js React Server Components, Middleware, Server 
Actions or Pages Router? Review how to generate Data clients for those use
cases: https://docs.amplify.aws/gen2/build-a-backend/data/connect-to-API/
=========================================================================*/

/*
"use client"
import { generateClient } from "aws-amplify/data";
import type { Schema } from "@/amplify/data/resource";

const client = generateClient<Schema>() // use this Data client for CRUDL requests
*/

/*== STEP 3 ===============================================================
Fetch records from the database and use them in your frontend component.
(THIS SNIPPET WILL ONLY WORK IN THE FRONTEND CODE FILE.)
=========================================================================*/

/* For example, in a React component, you can use this snippet in your
  function's RETURN statement */
// const { data: todos } = await client.models.Todo.list()

// return <ul>{todos.map(todo => <li key={todo.id}>{todo.content}</li>)}</ul>
