/** Política de privacidad y tratamiento de datos. Describe lo que la app hace de verdad: si cambia un dato, se cambia aquí. */
export default {
  title: 'Política de privacidad',
  intro:
    'Esta política explica qué datos maneja {app}, para qué, con quién se comparten y cómo puedes consultarlos, corregirlos o pedir que se borren. Se rige por la Ley 1581 de 2012 y sus normas reglamentarias en Colombia.',
  sections: [
    {
      title: '1. Quién responde por los datos',
      items: [
        'Datos del negocio y de quienes entran a la app: {app}, en {location}, es el responsable.',
        'Datos de los clientes de cada negocio (a quien se le presta): el responsable es el negocio que los registra. {app} es el encargado: los guarda y los procesa por cuenta del negocio y no los usa para nada más.',
      ],
      footer: 'Para cualquier asunto sobre tus datos, escríbenos por {contact}.',
    },
    {
      title: '2. Qué datos se guardan',
      items: [
        'Del negocio: nombre, tipo y número de documento, correo, celular y su configuración.',
        'De los usuarios (dueño, administradores, supervisores y cobradores): nombre, documento, celular, correo, contraseña cifrada, rol, rutas y lo que hacen en la app.',
        'De los clientes del negocio: nombre, cédula, celular, ocupación, dirección, barrio, ubicación de la casa, una referencia y, si el negocio las toma, fotos de la persona, el documento, la casa o el local.',
        'De los movimientos: créditos, cuotas, pagos, visitas, gastos y cajas, con su fecha, el lugar donde se registraron y la foto de soporte si la hay.',
        'Técnicos: dirección IP, tipo de dispositivo, nivel de batería durante la ruta, identificador para notificaciones y registros de errores.',
      ],
    },
    {
      title: '3. Para qué se usan',
      items: [
        'Dejar entrar a cada persona y mostrarle solo lo que su rol permite.',
        'Calcular cuotas, saldos, atrasos, puntajes, liquidaciones y reportes del negocio.',
        'Ordenar la ruta por cercanía y mostrar el mapa.',
        'Dejar constancia de quién hizo cada movimiento, cuándo y desde dónde.',
        'Enviar avisos del trabajo, como un crédito por aprobar.',
        'Dar soporte, cuidar la seguridad y corregir errores.',
      ],
      footer: 'No vendemos datos, no mostramos publicidad y no reportamos a centrales de riesgo.',
    },
    {
      title: '4. La ubicación del cobrador',
      paragraphs: [
        'La app pide permiso para usar la ubicación. Sirve para ordenar la ruta, guardar dónde se registró un cobro, una visita o un gasto, y mostrar al negocio dónde va cada cobrador.',
        'Si el negocio activa la ubicación en vivo, la app registra el recorrido durante el horario de ruta que el negocio configuró, aunque esté cerrada o con la pantalla apagada. Fuera de ese horario no registra el recorrido: solo guarda el lugar de un cobro, un crédito, una visita o un gasto en el momento en que se hace. Lo ven el negocio y las personas a las que les dio permiso.',
        'Puedes quitar el permiso en los ajustes del celular. La app sigue funcionando, pero sin ordenar por cercanía ni mostrar el recorrido.',
      ],
    },
    {
      title: '5. Cámara y fotos',
      paragraphs: [
        'La app usa la cámara o la galería solo cuando alguien decide agregar una foto: un cliente, un soporte de pago, un gasto o el código QR de una cuenta.',
      ],
    },
    {
      title: '6. Con quién se comparten',
      items: [
        'Con el equipo del mismo negocio, según los permisos que dio su administrador. Un negocio no ve los datos de otro: cada uno tiene su propia base de datos.',
        'Con los proveedores que hacen funcionar la app: servidores, almacenamiento de fotos (Cloudflare), notificaciones (Firebase, de Google), el mapa (OpenFreeMap y OpenStreetMap) y el cálculo de recorridos (OSRM), que recibe solo los puntos de salida y llegada. Algunos tienen servidores fuera de Colombia.',
        'Con WhatsApp, solo cuando un usuario decide enviar un recibo o escribirle a un cliente.',
        'Con una autoridad que los pida en ejercicio de sus funciones.',
      ],
    },
    {
      title: '7. Datos en el celular',
      paragraphs: [
        'Para trabajar sin señal, la app guarda en el celular una copia de los clientes y créditos de la ruta y lo que falta por subir. Protege tu celular con clave y cierra la sesión si lo vas a prestar, vender o cambiar.',
      ],
    },
    {
      title: '8. Cuánto tiempo se guardan',
      paragraphs: [
        'Mientras el negocio use {app}. Los pagos, créditos y cambios quedan en el historial del negocio y no se borran desde la app, para que las cuentas siempre se puedan revisar.',
        'Cuando el negocio deja el servicio puede pedirnos que borremos su información. Podemos conservar lo que la ley nos obligue a guardar.',
      ],
    },
    {
      title: '9. Tus derechos',
      paragraphs: ['En cualquier momento y sin costo puedes:'],
      items: [
        'Saber qué datos tuyos hay y para qué se usan.',
        'Pedir que se actualicen o se corrijan.',
        'Pedir que se borren o retirar tu autorización, cuando no exista un deber legal o contractual de conservarlos.',
        'Presentar una queja ante la Superintendencia de Industria y Comercio si no atendimos tu solicitud.',
      ],
      footer: 'Respondemos consultas en máximo 10 días hábiles y reclamos en máximo 15. Si eres cliente de un negocio, pídeselo primero a ese negocio; si nos escribes a nosotros, le pasamos tu solicitud.',
    },
    {
      title: '10. Cómo los protegemos',
      paragraphs: [
        'La conexión va cifrada (HTTPS), las contraseñas se guardan con un cifrado de un solo sentido, cada negocio está separado de los demás y cada persona ve solo lo que su rol permite. Ningún sistema es infalible: si un incidente afecta tus datos, lo informaremos.',
      ],
    },
    {
      title: '11. Página web, edad y cambios',
      items: [
        'La página {site} no usa publicidad ni rastreadores de terceros. Solo recuerda en tu navegador si prefieres el tema claro u oscuro.',
        '{app} es para mayores de 18 años.',
        'Si cambiamos algo importante de esta política, lo avisamos antes de que aplique.',
      ],
    },
  ],
}
