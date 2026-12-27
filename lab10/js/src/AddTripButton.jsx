function AddTripButton({onOpen}) {
  return <button className="primary" onClick={()=>onOpen({})}><Icon name="plus"/>Добавить путешествие</button>;
}

function TripDialog({place, onClose, onSave}) {
  const dialog = useRef(null);
  const [values,setValues] = useState({
    title:place.city || '',country:place.country || '',city:place.city || '',
    start:today,end:today,budget:place.price || '',description:''
  });
  useEffect(()=>{
    const node = dialog.current;
    node.showModal();
    return ()=>node.close();
  },[]);
  const wrongDates = values.start && values.end && values.end < values.start;
  const valid = !wrongDates && Object.values(values).every(v=>String(v).trim()) && Number(values.budget)>=0;
  function input(name) {
    return {value:values[name], onChange:event=>setValues({...values,[name]:event.target.value}),required:true};
  }
  function submit(e) {
    e.preventDefault();
    if (valid) onSave({...values,budget:Number(values.budget)});
  }
  return <dialog ref={dialog} onCancel={onClose} aria-label="Новая поездка">
    <form onSubmit={submit}>
      <h2>Новое путешествие</h2>
      <label className="full">Название поездки<input {...input('title')} maxLength="90"/></label>
      <label>Страна<input {...input('country')}/></label>
      <label>Город<input {...input('city')}/></label>
      <label>Начало<input type="date" min="1000-01-01" max="9999-12-31" {...input('start')}/></label>
      <label>Окончание<input type="date" min={values.start} max="9999-12-31" {...input('end')}/></label>
      {wrongDates && <span role="alert" className="full">Окончание должно быть не раньше начала.</span>}
      <label className="full">Бюджет, ₽<input type="number" min="0" step="1" {...input('budget')}/></label>
      <label className="full">Описание<textarea {...input('description')}/></label>
      <button type="button" onClick={onClose}>Отмена</button>
      <button className="primary" disabled={!valid}>Добавить</button>
    </form>
  </dialog>;
}